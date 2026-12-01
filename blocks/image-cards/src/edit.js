import { __ } from '@wordpress/i18n';
import { useBlockProps } from '@wordpress/block-editor';
import { TextControl, SelectControl, RadioControl, ToggleControl } from '@wordpress/components';
import EditorBlockShell from '../../_shared/EditorBlockShell';
import RepeaterField from '../../_shared/RepeaterField';

export default function Edit( { attributes, setAttributes, clientId } ) {
	const { title, headingLevel, columns, cards, paddingTop, paddingBottom } = attributes;
	const blockProps = useBlockProps( { className: 'container cb-istp2027-editor-block' } );

	return (
		<EditorBlockShell blockProps={ blockProps } clientId={ clientId } title="Image Cards" textDomain="cb-istp2027">
			<div className="cb-istp2027-editor-field-pair cb-istp2027-editor-field-pair--60-40">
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
					label={ __( 'Columns', 'cb-istp2027' ) }
					selected={ columns }
					options={ [
						{ label: __( 'Three', 'cb-istp2027' ), value: '3' },
						{ label: __( 'Two', 'cb-istp2027' ), value: '2' },
					] }
					onChange={ ( value ) => setAttributes( { columns: value } ) }
				/>
			</div>
			<RepeaterField
				label={ __( 'Cards', 'cb-istp2027' ) }
				value={ cards }
				onChange={ ( value ) => setAttributes( { cards: value } ) }
				layout="column"
				fields={ [
					{ name: 'image', label: __( 'Image', 'cb-istp2027' ), type: 'image' },
					{ name: 'meta', label: __( 'Meta (optional)', 'cb-istp2027' ), type: 'textarea', help: __( 'One per line; dots are added between them.', 'cb-istp2027' ) },
					{ name: 'title', label: __( 'Title', 'cb-istp2027' ), type: 'text' },
					{ name: 'subtitle', label: __( 'Subtitle (optional)', 'cb-istp2027' ), type: 'text' },
					{ name: 'intro', label: __( 'Short intro', 'cb-istp2027' ), type: 'textarea' },
				] }
				emptyRow={ { image: 0, imageUrl: '', meta: '', title: '', subtitle: '', intro: '' } }
			/>
			<div className="cb-istp2027-editor-field-pair">
				<ToggleControl
					label={ __( 'Top padding', 'cb-istp2027' ) }
					checked={ paddingTop }
					onChange={ ( value ) => setAttributes( { paddingTop: value } ) }
				/>
				<ToggleControl
					label={ __( 'Bottom padding', 'cb-istp2027' ) }
					checked={ paddingBottom }
					onChange={ ( value ) => setAttributes( { paddingBottom: value } ) }
				/>
			</div>
		</EditorBlockShell>
	);
}
