import { __ } from '@wordpress/i18n';
import { useBlockProps } from '@wordpress/block-editor';
import { TextControl, SelectControl, RadioControl } from '@wordpress/components';
import EditorBlockShell from '../../_shared/EditorBlockShell';
import RepeaterField from '../../_shared/RepeaterField';
import LinkFields from '../../_shared/LinkFields';

export default function Edit( { attributes, setAttributes, clientId } ) {
	const { title, headingLevel, cardStyle, cards } = attributes;
	const blockProps = useBlockProps( { className: 'container cb-istp2027-editor-block' } );
	const useIcons = 'icons' === cardStyle;

	const fields = [
		...( useIcons ? [ { name: 'icon', label: __( 'Icon (SVG or PNG)', 'cb-istp2027' ), type: 'image' } ] : [] ),
		{ name: 'title', label: __( 'Card title', 'cb-istp2027' ), type: 'text' },
		{ name: 'content', label: __( 'Card content', 'cb-istp2027' ), type: 'textarea' },
	];

	return (
		<EditorBlockShell blockProps={ blockProps } clientId={ clientId } title="Cards" textDomain="cb-istp2027">
			<div className="cb-istp2027-editor-field-pair">
				<TextControl
					label={ __( 'Title (optional)', 'cb-istp2027' ) }
					value={ title }
					onChange={ ( value ) => setAttributes( { title: value } ) }
				/>
				<SelectControl
					label={ __( 'Title level', 'cb-istp2027' ) }
					value={ headingLevel }
					options={ [
						{ label: 'H2', value: 'h2' },
						{ label: 'H3', value: 'h3' },
					] }
					onChange={ ( value ) => setAttributes( { headingLevel: value } ) }
				/>
			</div>
			<div className="cb-istp2027-radio-inline">
				<RadioControl
					label={ __( 'Cards show', 'cb-istp2027' ) }
					selected={ cardStyle }
					options={ [
						{ label: __( 'Numbers (1, 2, 3…)', 'cb-istp2027' ), value: 'numbers' },
						{ label: __( 'Icons', 'cb-istp2027' ), value: 'icons' },
					] }
					onChange={ ( value ) => setAttributes( { cardStyle: value } ) }
				/>
			</div>
			<RepeaterField
				label={ __( 'Cards', 'cb-istp2027' ) }
				value={ cards }
				onChange={ ( value ) => setAttributes( { cards: value } ) }
				layout="column"
				fields={ fields }
				emptyRow={ { icon: 0, iconUrl: '', title: '', content: '' } }
			/>
			<LinkFields attributes={ attributes } setAttributes={ setAttributes } />
		</EditorBlockShell>
	);
}
